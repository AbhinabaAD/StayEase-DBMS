package com.stayease.hotelbooking.service;

import com.stayease.hotelbooking.entity.HotelBranch;
import com.stayease.hotelbooking.entity.HotelServiceEntity;
import com.stayease.hotelbooking.repository.HotelBranchRepository;
import com.stayease.hotelbooking.repository.HotelServiceRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Optional;

@Service
public class HotelServiceManager {

    private final HotelServiceRepository hotelServiceRepository;
    private final HotelBranchRepository branchRepository;

    public HotelServiceManager(HotelServiceRepository hotelServiceRepository,
                               HotelBranchRepository branchRepository) {
        this.hotelServiceRepository = hotelServiceRepository;
        this.branchRepository = branchRepository;
    }

    public List<HotelServiceEntity> getAllServices() {
        return hotelServiceRepository.findAll();
    }

    public Optional<HotelServiceEntity> getServiceById(Integer id) {
        return hotelServiceRepository.findById(id);
    }

    public List<HotelServiceEntity> getServicesByBranch(Integer branchId) {
        return hotelServiceRepository.findByBranch_BranchId(branchId);
    }

    public List<HotelServiceEntity> getServicesByName(String serviceName) {
        return hotelServiceRepository.findByServiceNameIgnoreCase(serviceName);
    }

    @Transactional
    public HotelServiceEntity saveService(HotelServiceEntity service) {
        service.setServiceId(null);
        service.setBranch(resolveBranch(service));
        return hotelServiceRepository.saveAndFlush(service);
    }

    @Transactional
    public HotelServiceEntity updateService(Integer id, HotelServiceEntity updated) {
        HotelServiceEntity existing = hotelServiceRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Service not found"));
        existing.setBranch(resolveBranch(updated));
        existing.setServiceName(updated.getServiceName());
        existing.setDescription(updated.getDescription());
        existing.setServicePrice(updated.getServicePrice());
        return hotelServiceRepository.saveAndFlush(existing);
    }

    @Transactional
    public void deleteService(Integer id) {
        if (!hotelServiceRepository.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Service not found");
        }
        hotelServiceRepository.deleteById(id);
        hotelServiceRepository.flush();
    }

    private HotelBranch resolveBranch(HotelServiceEntity service) {
        Integer id = service.getBranch() == null ? null : service.getBranch().getBranchId();
        if (id == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Hotel branch is required");
        }
        return branchRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Hotel branch not found"));
    }
}
